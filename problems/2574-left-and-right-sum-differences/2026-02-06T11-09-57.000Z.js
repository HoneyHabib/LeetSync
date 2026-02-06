/**
 * @param {number[]} nums
 * @return {number[]}
 */
var leftRightDifference = function(nums) {
    let leftSum=0;
    let answer=[]
    let totalSum=0
    const len=nums.length
    ;
    for(let num of nums){
         totalSum += num
    }

    for(let i=0;i<len;i++){
        let rightSum=totalSum-leftSum-nums[i]

        let difference= Math.abs(leftSum - rightSum);
        answer.push(difference);

        leftSum+=nums[i]
    }
    return answer;
};