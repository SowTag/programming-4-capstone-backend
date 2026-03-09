# Pathfinder API

## Main features

- Multithreaded pathfinding engine, thanks to a worker pool at `src/service/worker-pool.js`
- Multi-engine pathfinding, allowing executing in Node.js and other engines (like an FFI-based Rust implementation I planned)
- Multi-algorithm pathfinding, for now Djikstra and A*
- Multiple distance metrics supported, changing the cost for non-orthogonal node traversal and valid neighbors
- Result monad-based service layer, reserving exceptions for truly exceptional states
- Partial type safety thanks to JSdoc typechecked by TypeScript
- Tracking service and middleware, with details available at the /api/metadata/stats endpoint
- LRU cache for memoizing some endpoint/service results
- Authentication using JSON Web Tokens
- Fully Functional style codebase, no classes and minimal shared state prioritizing pure, stateless functions
- Middleware-level validations powered by Zod, so bodies, queries and parameters are fully validated before even touching the controller layer
- Unit and end-to-end tests powered by Jest with >80% coverage
- Docker support with a Dockerfile provided in the repo root
- GitLab CI/CD pipeline that typechecks and tests the codebase, and then builds and publishes a Docker container
- Strict linting with ESLint, almost all rules enabled as errors alongside Prettier for code formatting
- Postman collection available at `/postman-collection.json`

## Setup

To get up and running you need to run `npm install` or whatever package manager you use and then use `npm sync:repositories` to sync the DB to the model schemas.

You can then use `npm dev` or `npm start` to start the API in development or production mode, respectively. Notice that production mode will disable debug logging.

You can also configure extra options in your environment by using environment variables or the `.env` file. A template is available at `.env.example` but the server will work flawlessly without any environment variables set as it will just use some defaults defined at `src/utils/env.js`

## Scripts

There are several scripts available, mostly for development:

- `start` starts up the server in production mode
- `dev` starts up the server in development mode, with `nodemon` for auto reloads.
- `lint` will run ESLint, note that ESLint is configured with _most_ rules on.
- `lint:fix` will run ESLint with the `--fix` flag, allowing ESLint to fix some issues automatically (will write to files, be sure to have a clean branch)
- `format` will run Prettier with the `--write` flag, automatically formatting the codebase (will write to files, be sure to have a clean branch)
- `test` will run **ALL** tests using Jest.
- `typecheck` will typecheck the codebase using TypeScript, this is mostly used to typecheck some JSdoc I've added to JS. Notice this will most likely fail since most of the code doesn't have JSdoc. TypeScript is mostly configured for IDE integration and I added it just so the internal API felt more reliable.
- `sync:repositories` will sync the models to the database. This is only required on first setup and when updating models, beware this might delete data since I haven't set up a reasonable migration system.


## Postman

The whole API is available through a Postman collection available at `./postman-collection.json`. Make sure to import it using your Postman client.

## Docker

The API can run under a Docker environment for testing or containerization in general, you can build it using `docker buildx build . -t <imagename>` assuming you use Docker Buildx.

## Code structure

The code structure is pretty self explanatory. `src/algorithm` contains algorithm implementation, `src/service` the service layer and so on. The `tests/` folder tries to follow the same structure so you should be able to easily navigate around.

## Disclaimer

The codebase is based on some requirements I've not have word in. For instance, one of the requirements was to "make sure algorithms check all possible routes" which is absurd. Don't take this as an example on how **I** design systems. Take it as an example of... well, nothing.