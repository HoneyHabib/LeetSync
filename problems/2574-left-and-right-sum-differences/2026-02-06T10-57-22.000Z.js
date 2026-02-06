/**
 * @param {number[]} nums
 * @return {number[]}
 */
var leftRightDifference = function(nums) {
    let leftSum=[0];
    let rightSum=[0];
    let runningLSum=0;
    let runningRSum=0;
    let answer=[]
    const len=nums.length
    for(let i=0;i<len-1;i++){
        runningLSum+=nums[i];
        leftSum.push(runningLSum)
    }
    for(let i=len-1;i>0;i--){
        runningRSum+=nums[i];
        rightSum.push(runningRSum);
    }
    rightSum.reverse();
    for(let i=0;i<len;i++){
        let difference= Math.abs(leftSum[i] - rightSum[i]);
        answer.push(difference);
    }
    return answer;
};