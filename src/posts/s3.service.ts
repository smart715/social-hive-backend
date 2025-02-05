import { Injectable, BadRequestException } from '@nestjs/common';
import { S3 } from '@aws-sdk/client-s3';
import { ConfigService } from '@nestjs/config';
import ffmpeg from 'fluent-ffmpeg';
import { writeFile, unlink } from 'fs/promises';
import sharp from 'sharp';
import { tmpdir } from 'os';
import { join } from 'path';
import { promises as fs } from 'fs'; 

@Injectable()
export class S3Service {
	private s3: S3;
	private QUALITY_SETTINGS = {
		image: {
			low: 100, // width 100
			medium: 400, // width 500
		},
		video: {
			low: '640x?',
			medium: '1280x?'
		},
	};
	private bucketName;
	private awsRegion;

	constructor(private configService: ConfigService) {
		/** aws s3 configuration. */
		this.s3 = new S3({
			region: this.configService.get('AWS_S3_REGION'),
			credentials: {
				accessKeyId: this.configService.get('AWS_S3_ACCESS_KEY_ID'),
				secretAccessKey: this.configService.get('AWS_S3_SECRET_ACCESS_KEY'),
			},
		});
		this.bucketName = this.configService.get('AWS_S3_BUCKET_NAME');
		this.awsRegion = this.configService.get('AWS_S3_REGION')
	}

	async uploadFileToS3(file: Express.Multer.File): Promise<string> {
		const key = `${Date.now()}-${file.originalname}`;
		const originalkey = `uploads/high/${key}`;
		const params = {
			Bucket: this.bucketName,
			Key: originalkey,
			Body: file.buffer,
			ContentType: file.mimetype,
		};

		try {
			const result = await this.s3.putObject(params);
			this.compressFile(file, key).catch((err) => console.error('Compressiong Image Task Error:', err));
			return `https://${this.bucketName}.s3.${this.awsRegion}.amazonaws.com/${originalkey}`;
		} catch (err) {
			throw new BadRequestException(`Failed to upload file: ${err.message}`);
		}
	}

	/** getting video duration using ffmpeg package */
	async getVideoDuration(file: Express.Multer.File): Promise<number> {
		return new Promise((resolve, reject) => {
			// Set path to ffmpeg and ffprobe binaries if needed
			ffmpeg.setFfmpegPath('/usr/bin/ffmpeg');  // Replace with actual path
			ffmpeg.setFfprobePath('/usr/bin/ffprobe');  // Replace with actual path
			const tempFilePath = `/tmp/${Date.now()}-${file.originalname}`;

			// Write the file to a temporary location for FFmpeg processing
			const fs = require('fs');
			fs.writeFileSync(tempFilePath, file.buffer);

			ffmpeg.ffprobe(tempFilePath, (err, metadata) => {
				if (err) {
					fs.unlinkSync(tempFilePath);
					return reject(err);
				}
				const duration = metadata.format.duration; // Duration in seconds
				fs.unlinkSync(tempFilePath); // Clean up temp file
				resolve(duration);
			});
		});
	}

	/** validating the image dimension */
	async validateImageDimensions(fileBuffer: Buffer): Promise<void> {
		const metadata = await sharp(fileBuffer).metadata();
		const { width, height } = metadata;

		const allowedDimensions = [
			{ width: 1080, height: 1080 }, // Square
			{ width: 1200, height: 627 }, // Landscape
			{ width: 627, height: 1200 }, // Portrait
		];

		/** check if the image dimension is matched with allowed ones */
		const isValid = allowedDimensions.some(
			(dim) => dim.width === width && dim.height === height,
		);

		if (!isValid) {
			throw new BadRequestException(
				`Invalid image dimensions. Allowed dimensions are: 
				1080x1080 (square), 1200x627 (landscape), 627x1200 (portrait).`,
			);
		}
	}

	async compressFile(file: Express.Multer.File, key: string): Promise<void> {
		const results = {};
		const isImage = file.mimetype.startsWith('image/');
		const isVideo = file.mimetype.startsWith('video/');
	
		if (isImage) {
			// Process Image Compression
			for (const [qualityLabel, quality] of Object.entries(this.QUALITY_SETTINGS.image)) {
				const compressedBuffer = await sharp(file.buffer)
				.resize({ width: quality })  // Resize based on maxWidth
				.toBuffer();
				// Upload to S3
				const compressedkey = `uploads/${qualityLabel}/${key}`;
				const params = {
					Bucket: this.bucketName,
					Key: compressedkey,
					Body: compressedBuffer,
					ContentType: file.mimetype,
				};
				const uploadResult = await this.s3.putObject(params);
	
				results[qualityLabel] = `https://${this.bucketName}.s3.${this.awsRegion}.amazonaws.com/${compressedkey}`;
			}
		} else if (isVideo) {
			// Save the original file temporarily
			const tempInputPath = join(tmpdir(), file.originalname);
			await writeFile(tempInputPath, file.buffer);
	
			for (const [qualityLabel, quality] of Object.entries(this.QUALITY_SETTINGS.video)) {
				const tempOutputPath = join(tmpdir(), `${qualityLabel}-${file.originalname}`);
	
				await this.processVideo(tempInputPath, tempOutputPath, quality);
				const videoBuffer = await fs.readFile(tempOutputPath);
	
				// Upload compressed video to S3
				// const videoBuffer = await writeFile(tempOutputPath, file.buffer);
				
				
				const compressedkey = `uploads/${qualityLabel}/${key}`;
				const params = {
					Bucket: this.bucketName,
					Key: compressedkey,
					Body: videoBuffer,
					ContentType: file.mimetype,
				};
				const uploadResult = await this.s3.putObject(params);
	
				results[qualityLabel] = `https://${this.bucketName}.s3.${this.awsRegion}.amazonaws.com/${compressedkey}`;
				// Delete temp file
				await unlink(tempOutputPath);
			}
	
			// Delete original temp file
			await unlink(tempInputPath);
		}
		console.log(results)
	}

	/** Convert FFmpeg to a promise-based function */
	processVideo = (inputPath: string, outputPath: string, quality: string) => {
		return new Promise<void>((resolve, reject) => {
			ffmpeg(inputPath)
			.outputOptions(['-preset slow', '-crf 28']) // Adjust CRF for quality
			.size(quality)
			.save(outputPath)
			.on('end', resolve)
			.on('error', reject);
		});
	};
}
