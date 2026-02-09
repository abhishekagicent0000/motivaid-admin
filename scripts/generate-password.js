const bcrypt = require('bcryptjs');
bcrypt.hash(process.argv[2], 10).then(hash => console.log(hash));
