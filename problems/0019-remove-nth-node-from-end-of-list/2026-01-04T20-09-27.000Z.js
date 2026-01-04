/**
 * Definition for singly-linked list.
 * function ListNode(val, next) {
 *     this.val = (val===undefined ? 0 : val)
 *     this.next = (next===undefined ? null : next)
 * }
 */
/**
 * @param {ListNode} head
 * @param {number} n
 * @return {ListNode}
 */
var removeNthFromEnd = function(head, n) {
    let dummy = new ListNode(0);
    dummy.next = head;
    let firstP=dummy;
    let secondP=dummy;

    for(i=0;i<=n;i++){
        firstP=firstP.next
    }

    while(firstP!==null){
        firstP=firstP.next;
        secondP=secondP.next;
    }
    secondP.next=secondP.next.next;
    
    return dummy.next;
};