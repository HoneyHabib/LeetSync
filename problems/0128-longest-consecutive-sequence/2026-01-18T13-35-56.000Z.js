/**
 * @param {number[]} nums
 * @return {number}
 */
var longestConsecutive = function(nums) {
    if(nums.length===0) return 0;

    const hashSet= new Set(nums);
    let streak=0
    for(const num of hashSet){
        if(!hashSet.has(num-1)){
            let currNumber=num;
            let currStreak=1;

            while(hashSet.has(currNumber+1)){
            currNumber++;
            currStreak++;
            }

            streak=Math.max(streak,currStreak)
        }   

    }
    return streak;
};