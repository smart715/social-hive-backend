import { Injectable } from '@nestjs/common';
import PinataClient from '@pinata/sdk';
import axios from 'axios';

@Injectable()
export class IpfsService {
	private pinata = new PinataClient(process.env.PINATA_API_KEY, process.env.PINATA_API_SECRET);

	async upload(data: any): Promise<string> {
		const options = {
			pinataMetadata: {
				name: `${data.id} - ${data.walletAddress}`,
			},
			pinataOptions: {
				cidVersion: 0 as 0
			}
		};
		const result = await this.pinata.pinJSONToIPFS(data, options);
		return result.IpfsHash;
	}

	async get(cid: string): Promise<any> {
		const url = `https://cloudflare-ipfs.com/ipfs/${cid}`;
		const response = await fetch(url);
		if (!response.ok) {
			throw new Error(`Failed to fetch IPFS data: ${response.statusText}`);
		}
		return await response.json();
	}
}
