import {Module} from '@nestjs/common';
import {RegisterModules} from './config/register-module';

@Module({
	imports: RegisterModules,
	controllers: [],
	providers: [],
})
export class AppModule {}
