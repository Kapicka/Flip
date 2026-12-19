# Flip
Flip is web multiplayer platformer game.

### Prerequisites
Use Node.js 22.12 or newer and a MongoDB server. The game uses the
`scores` database on `127.0.0.1:27017` by default. For a remote server,
set `MONGODB_URI` in the server environment and keep credentials out of Git.

### Installing
Install the locked dependencies with
```
npm ci
```
To start database run:
```
npm run db 

```

###  Developer mode
To run game in developer mode run:
```
npm start
```
Open http://localhost:8081 and refresh after JavaScript changes. Restart
the server after editing the HTML or static files referenced by it.
###  Build and run for production
Build the project with:
```
npm run build 
```
start game: 
```
npm run app 
```

## Checking dependencies

Run these commands from the repository root with a clean working tree.

```sh
npm ci --ignore-scripts
npm audit
npm audit fix --ignore-scripts
git diff -- package.json package-lock.json
npm ci --ignore-scripts
npm audit
npm run build
npm test
```

If advisories remain, use `npm explain <package>` and `npm outdated` to
identify which direct dependencies need upgrading. Review breaking changes
before updating a major version. Repeat the clean install, audit, build and
tests after each upgrade. The tests use a local HTTP server and mock score
writes. Check score saving against MongoDB separately.

## Author
Ondřej Hanuš

## License
This project is licensed under the MIT License - see the [LICENSE.md](LICENSE.md) file for details
