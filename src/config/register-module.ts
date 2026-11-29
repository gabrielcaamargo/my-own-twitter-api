import {ModuleMetadata} from '@nestjs/common';
import {ConfigModule} from '@nestjs/config';
import {DatabaseModule} from 'src/database/database.module';
import {AuthModule} from 'src/modules/auth/auth.module';

export const RegisterModules: ModuleMetadata['imports'] = [
	ConfigModule.forRoot({
		isGlobal: true,
	}),
	DatabaseModule,
	AuthModule,
];
