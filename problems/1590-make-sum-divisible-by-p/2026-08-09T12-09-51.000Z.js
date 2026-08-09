/**
 * @param {number[]} nums
 * @param {number} p
 * @return {number}
 */
var minSubarray = function(nums, p) {
    //we can use for loop as well
    let totalSum = nums.reduce((a,b)=> a+b,0);

    let r= totalSum%p;

    if(r===0) return 0;
    let prefixMod= new Map();
    prefixMod.set(0, -1);
    let prefixSum=0;
    const n=nums.length;
    let minLength=n;

    for(let i=0;i<n;i++){
        //instad of saving prefixsum we directly gonna save mod of prefixSum that we need in map
        prefixSum =(prefixSum+ nums[i])%p;
        // adding p here just for if prefixSum-r is negative adding p to mod p will mot affect anything but just will make the value positive.
        let target=(prefixSum-r+p)%p;

        if(prefixMod.has(target)){
            //we are subs cause we want len of arr so where this target found and the current index subs to get the len.
            minLength=Math.min(minLength,i-prefixMod.get(target))
        }

        prefixMod.set(prefixSum,i);
    }
    if(minLength<n) return minLength
    else  return -1;
};