import { BadRequestException } from "@nestjs/common";

export const delay = (ms: number): Promise<void> => {
	return new Promise(resolve => setTimeout(resolve, ms));
}

export const validateWalletAddress = (walletAddress: string) => {
	const regex = /^0x[a-fA-F0-9]{40}$/;
	if (!regex.test(walletAddress)) {
		throw new BadRequestException("Invalid wallet address");
	}
	return true;
}