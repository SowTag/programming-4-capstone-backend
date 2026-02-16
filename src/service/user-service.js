import { UsersRepository } from '../repository/main-repository.js';
import { toUserDto } from '../mappers/user-mapper.js';
import { makeCrudService } from './crud-operations.js';

const crud = makeCrudService({
    entityName: 'user',
    repository: UsersRepository,
    toDbRecord: data => ({
        email: data.email,
        username: data.username,
    }),
    toDto: toUserDto,
});

const createUser = async createUserRequest => crud.create(createUserRequest);

const listUsers = async () => crud.listAll();

const getUserById = crud.getById;

const updateUser = crud.update;

const deleteUser = crud.remove;

export default {
    createUser,
    deleteUser,
    getUserById,
    listUsers,
    updateUser,
};

export { createUser, deleteUser, getUserById, listUsers, updateUser };
