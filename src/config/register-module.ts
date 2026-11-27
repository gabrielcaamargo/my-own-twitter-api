import {ModuleMetadata} from '@nestjs/common';
import {ConfigModule} from '@nestjs/config';

export const RegisterModules: ModuleMetadata['imports'] = [
	ConfigModule.forRoot({
		isGlobal: true,
	}),
];
