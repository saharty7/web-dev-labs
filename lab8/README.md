# CSE343 Lab 8 - Mini Twitter

Node.js + Express backend based on Lab 8, pages 24–30. Uses JavaScript arrays and objects, not a database. The POST /posts endpoint preserves the lab's 201 empty response; IDs were added for the remaining endpoints. Comment body uses `content`. Data starts empty and resets on restart.

## Run on Windows
1. Install Node.js LTS from https://nodejs.org/ (Node 18 or newer required; use a supported LTS).
2. Extract the ZIP and open the mini-twitter folder in VS Code.
3. Open Terminal > New Terminal. Run `node -v` and `npm -v`.
4. Run `npm install` (internet required), then `npm start`.
5. Open http://localhost:3000/api-docs/ in your browser. Keep the terminal running.
6. Stop the server with Ctrl+C. If PowerShell blocks npm.ps1, use Command Prompt or `npm.cmd install` and `npm.cmd start`.

## Swagger testing order (fresh server)
Expand each endpoint, click Try it out, enter the data, then click Execute.

| Method | Path | Body | Expected status |
|---|---|---|---|
| GET | /posts | none | 200, [] |
| POST | /posts | {"title":"First post","content":"Hello"} | 201 |
| GET | /posts/1 | none | 200 |
| PUT | /posts/1 | {"title":"Updated post","content":"Edited"} | 200 |
| GET | /posts/1/comments | none | 200, [] |
| POST | /posts/1/comments | {"content":"Nice post!"} | 201 |
| GET | /posts/1/comments | none | 200, comment included |
| DELETE | /posts/1 | none | 204 |
| GET | /posts/1 | none | 404 |

Use the actual ID returned by GET /posts if you create more posts. Delete last. Missing resources return 404 and invalid payloads return 400.

## Automated tests
After installing dependencies, run `npm test` in a separate terminal (or after stopping the server). Tests start an independent server on an available port. They cover all seven endpoints, error cases, and the Swagger UI page. No manual server startup is needed for this command.

## Files
- server.js: Express server and all endpoints.
- swagger.json: OpenAPI specification for Swagger UI.
- package.json: dependencies and scripts.
- test.js: automated API tests.
- README.md: instructions.

Dependency installation could not be completed in the creation environment because npm registry DNS was unavailable. JavaScript syntax and JSON parsing were checked; live integration tests must be run locally after npm install.
