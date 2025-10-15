/**
 * @param {number[]} nums
 * @return {boolean}
 */
var containsDuplicate = function(nums) {
    const distinctInt=new Set(nums)
    if(distinctInt.size < nums.length)
    return true;
    else 
    return false;
};