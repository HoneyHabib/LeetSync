/**
 * @param {number[][]} grid
 * @return {number}
 */
var equalPairs = function(grid) {
    let rowMap=new Map();
    let count=0;

    for(const row of grid){
        let rKey= JSON.stringify(row)
        rowMap.set(rKey,(rowMap.get(rKey)||0)+1)
    }

    for(i=0;i<grid.length;i++){
        const column=[];
        for(j=0;j<grid.length;j++){
            column.push(grid[j][i]);
        }
        const cKey=JSON.stringify(column)
        if(rowMap.has(cKey)){
            count+=rowMap.get(cKey)
        }
    }
    return count;
};