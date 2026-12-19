/**
 * @param {number[]} nums
 * @return {number[]}
 */
var getConcatenation = function(nums) {
    let ans=[];
    ans = [...nums];
    const n= nums.length;

    for(i=0;i<n;i++){
        ans.push(ans[i]);
    }
    return ans;

};