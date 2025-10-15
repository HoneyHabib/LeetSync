/**
 * @param {string} s
 * @return {boolean}
 */

var isPalindrome = function(s) {
  let left =0;
  let right= s.length-1;
  let isAlphanumeric = /[a-z0-9]/i ;
  while(left<right){
    while(left < right && !isAlphanumeric.test(s[left])){
        left++
    }
    while(left < right && !isAlphanumeric.test(s[right])){
        right--
    }
    if(s[left].toLowerCase() != s[right].toLowerCase()){
        return false
    }
    left++
    right--
  }
  return true;
};