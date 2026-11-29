import {Test} from '@nestjs/testing';
import {AuthController} from './auth.controller';
import {AuthService} from './auth.service';
import type {CreateUserDTO} from './dto/create-user.dto';

describe('AuthController', () => {
	let controller: AuthController;
	const authService = {signup: jest.fn()};

	beforeEach(async () => {
		jest.resetAllMocks();

		const moduleRef = await Test.createTestingModule({
			controllers: [AuthController],
			providers: [{provide: AuthService, useValue: authService}],
		}).compile();

		controller = moduleRef.get(AuthController);
	});

	it('delegates signup to AuthService and returns its result', async () => {
		const body: CreateUserDTO = {
			firstName: 'Jane',
			lastName: 'Doe',
			userName: 'janedoe',
			password: 'SuperSecret!',
			email: 'jane.doe@example.com',
		};
		const publicUser = {id: 'some-id', ...body, password: undefined};
		authService.signup.mockResolvedValue(publicUser);

		await expect(controller.signup(body)).resolves.toBe(publicUser);
		expect(authService.signup).toHaveBeenCalledWith(body);
	});
});
