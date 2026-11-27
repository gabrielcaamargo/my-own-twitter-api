import {ModuleMetadata} from '@nestjs/common';
import {ConfigModule} from '@nestjs/config';
import {DrizzleModule} from '@nestjs/drizzle';
import {drizzle} from 'drizzle-orm/node-postgres';

export const RegisterModules: ModuleMetadata['imports'] = [
	ConfigModule.forRoot({
		isGlobal: true,
	}),
	DrizzleModule.forRoot({
		drizzle,
		connection: process.env.DATABASE_URL as string,
	}),
];
