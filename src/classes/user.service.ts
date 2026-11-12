export class UserService {

async getProfile(id?: number): Promise<User> {...}
async saveProfile(name: string, email: string): Promise<void> {... }
async savePhoto(photo: string): Promise<string> {...}
async savePassword(password: string): Promise<void> {...}
}
