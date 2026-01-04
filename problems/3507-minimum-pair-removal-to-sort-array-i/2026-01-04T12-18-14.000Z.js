/**
 * @param {number[]} nums
 * @return {number}
 */
var minimumPairRemoval = function(nums) {
    let count=0;
    function isAscending(nums){
        for(let i=0;i<nums.length-1;i++){
            if(nums[i]>nums[i+1])
            return false;
        }return true;
    }

    while(!isAscending(nums)){
        let minSum=Infinity;
        let index=-1
        for(let i=0;i<nums.length-1;i++){
            if(nums[i]+nums[i+1]<minSum){
                minSum=nums[i]+nums[i+1];
                index=i
            }
        }
        nums.splice(index,2,minSum);
        count++
    }
    return count;
};