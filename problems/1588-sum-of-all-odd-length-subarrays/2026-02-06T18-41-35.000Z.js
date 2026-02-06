/**
 * @param {number[]} arr
 * @return {number}
 */
var sumOddLengthSubarrays = function(arr) {
    const n = arr.length;
    let ans=0;

    for(i=0;i<n;i++){
        //equation to find the all sub array (i + 1) * (n - i)
        const startOption=i+1;
        const endOption=n-i;
        const total= startOption*endOption;
        //oddSubarr is how many time arr[i] ele is going to be there
        const oddSubarr=Math.floor((total+1)/2);
        //so multiplying this to exact el arr[i] gives same result as adding
        ans += arr[i] * oddSubarr;
    }
    return ans;
};