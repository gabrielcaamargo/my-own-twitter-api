import {
	IsEmail,
	IsString,
	IsStrongPassword,
	MaxLength,
	MinLength,
} from 'class-validator';

export class CreateUserDTO {
	@IsString()
	firstName: string;

	@IsString()
	lastName: string;

	@IsString()
	@MaxLength(16)
	@MinLength(4)
	userName: string;

	@IsString()
	@IsStrongPassword(
		{
			minLength: 8,
			minLowercase: 1,
			minUppercase: 1,
			minSymbols: 1,
			minNumbers: 0,
		},
		{
			message:
				'password must be at least 8 characters and include an uppercase letter, a lowercase letter and a symbol',
		},
	)
	password: string;

	@IsEmail()
	email: string;
}
