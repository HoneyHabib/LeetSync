/**
 * @param {number[]} nums
 * @return {boolean}
 */
var containsDuplicate = function(nums) {
    let noDuplicate=new Set()
    nums.forEach(add)
    function add(item){
        noDuplicate.add(item)
    }
    if(noDuplicate.size<nums.length)
        return true;
    else 
        return false;
};