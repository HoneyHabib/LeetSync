/**
 * @param {string[]} list1
 * @param {string[]} list2
 * @return {string[]}
 */
var findRestaurant = function(list1, list2) {
    let l1Map= new Map();
    let minSum=Infinity;
    let result=[]

    for(let i=0;i<list1.length;i++){
        l1Map.set(list1[i],i);
    }

    for(let i=0;i<list2.length;i++){
        if(l1Map.has(list2[i])){
            let indexSum=i+l1Map.get(list2[i]);
            if(indexSum===minSum){
                result.push(list2[i])
            }
            else if(indexSum<minSum){
                result= [list2[i]];
                minSum=indexSum;
            }
        }
    }
    return result;
};