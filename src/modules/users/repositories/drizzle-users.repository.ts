import {Injectable} from '@nestjs/common';
import {eq} from 'drizzle-orm';
import {InjectDatabase, type Database} from 'src/database/database.provider';
import {users} from 'src/database/schema/users.schema';
import {UsersRepository} from './users.repository';
import {CreateUserData, UpdateUserData, User} from 'src/domain/user/user.types';

@Injectable()
export class DrizzleUsersRepository extends UsersRepository {
	constructor(@InjectDatabase() private readonly db: Database) {
		super();
	}

	async findById(id: string): Promise<User | null> {
		console.log('Hello from drizzle');
		return (await this.db.query.users.findFirst({where: {id}})) ?? null;
	}

	async findByUnique(email: string, userName: string): Promise<User | null> {
		const user = await this.db.query.users.findFirst({
			where: {
				OR: [{email}, {userName}],
			},
		});

		return user ?? null;
	}

	async create(data: CreateUserData): Promise<User> {
		const [user] = await this.db.insert(users).values(data).returning();
		return user;
	}

	async update(id: string, data: UpdateUserData): Promise<User | null> {
		const [user] = await this.db
			.update(users)
			.set(data)
			.where(eq(users.id, id))
			.returning();
		return user ?? null;
	}
}
