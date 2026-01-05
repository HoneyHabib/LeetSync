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
var swapPairs = function(head) {
    if(!head || !head.next){
        return head;
    }
    let newHead=head.next;
    let prev=null;
    let curr=head;
    while(curr && curr.next){
        let temp=curr.next;
        curr.next=temp.next;
        temp.next=curr;

        if(prev){
            prev.next=temp;
        }
        prev=curr;
        curr=curr.next
    }
    return newHead
};