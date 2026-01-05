/**
 * Definition for singly-linked list.
 * function ListNode(val, next) {
 *     this.val = (val===undefined ? 0 : val)
 *     this.next = (next===undefined ? null : next)
 * }
 */
/**
 * @param {ListNode} head
 * @param {number} left
 * @param {number} right
 * @return {ListNode}
 */
var reverseBetween = function(head, left, right) {
    if(left===right) return head;
    let dummyNode=new ListNode(-1);
    dummyNode.next=head
    let prev=dummyNode
    
    for(let i=1;i<left;i++){
        prev=prev.next
    }
    let curr=prev.next
    for(i=0;i<right-left;i++){
        let temp=curr.next;
        curr.next=temp.next;
        temp.next=prev.next;
        prev.next=temp
    }
    return dummyNode.next;
};