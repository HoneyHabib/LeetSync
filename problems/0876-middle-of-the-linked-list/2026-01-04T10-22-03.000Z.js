/**
 * Definition for singly-linked list.
 * function ListNode(val, next) {
 *     this.val = (val===undefined ? 0 : val)
 *     this.next = (next===undefined ? null : next)
 * }
 */
/**
 * @param {ListNode} head
 * @return {ListNode}
 */
var middleNode = function(head) {
    sp=head;
    fp=head;

    while(fp && fp.next !== null){
        sp=sp.next;
        fp=fp.next.next
    }
    return sp;
};