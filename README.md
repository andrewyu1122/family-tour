# Family Tour

A link-gated, static family viewer. The public page contains a small loader and encrypted files. Open the complete invitation link on a recent browser to see the tour.

## Publishing

Serve the root of the publishing branch with GitHub Pages. The viewer uses relative paths and does not require a build service. Leave `.nojekyll` present.

## Sharing

The visitor’s browser uses a random 256-bit key from the URL fragment to decrypt authenticated AES-GCM content. Each file has its own nonce and authenticated identifier. Large assets are loaded on demand. The loader does not persist the key in local storage.

Treat the full link as a private invitation. Anyone holding a copy can open and save the content. Never post it in this repository, issues, actions, logs or screenshots. Protect the publishing account and its other sites on the same origin. Anyone able to change the served JavaScript could access a visitor's key.

To issue a different invitation, encrypt a fresh edition with a new key and update the release. Changing the current link cannot revoke copies of an older edition or files already downloaded.
