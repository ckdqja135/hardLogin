const {odd, even} = require('./var');
const checkNumber = require('./func');

function checkString (str) {
    if (str.length % 2) {
        return odd;
    } else {
        return even;
    }
}

console.log(checkNumber(5));
console.log(checkString('World'));