/**
 * @param {number[]} nums
 * @param {number} target
 * @return {number[]}
 */
var twoSum = function(nums, target) {
    const hashMap=new Map();
    for(let i=0;i<nums.length;i++){
        hashMap.set(nums[i],i);
    }

    for(let i=0;i<nums.length;i++){
        let nums2=target-nums[i]
        if(hashMap.has(nums2) && hashMap.get(nums2)!==i){
            return[i,hashMap.get(nums2)]
        }
    }
    return [];
};