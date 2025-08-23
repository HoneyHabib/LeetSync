/**
 * @param {number[]} nums1
 * @param {number[]} nums2
 * @return {number[]}
 */
var intersect = function(nums1, nums2) {
    const map= new Map()
    for(n of nums1){
        map.set(n, (map.get(n) ||0)+1);
    }
    const number=[]
    for(n of nums2){
        if(map.has(n) && map.get(n)>0){
            number.push(n)
            map.set(n, (map.get(n))-1)
        }
    }
    return number;
    
}