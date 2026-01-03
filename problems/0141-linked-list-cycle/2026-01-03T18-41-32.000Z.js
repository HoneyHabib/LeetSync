/**
 * Definition for singly-linked list.
 * function ListNode(val) {
 *     this.val = val;
 *     this.next = null;
 * }
 */

/**
 * @param {ListNode} head
 * @return {boolean}
 */
var hasCycle = function(head) {
    sp=head;
    fp=head;
    while(fp!==null && fp.next!==null){
        sp=sp.next;
        fp=fp.next.next
        if(sp==fp){
            return true
        }
    }
    return false;
};