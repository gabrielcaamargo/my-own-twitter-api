export type User = {
	id: string;
	firstName: string;
	lastName: string;
	userName: string;
	password: string;
	email: string;
	createdAt: Date;
	updatedAt: Date;
};

export type CreateUserData = Pick<
	User,
	'firstName' | 'email' | 'lastName' | 'password' | 'userName'
>;

export type UpdateUserData = Partial<CreateUserData>;

export type PublicUser = Omit<User, 'password'>;
