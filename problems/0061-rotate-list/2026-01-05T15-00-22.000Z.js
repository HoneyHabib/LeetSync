/**
 * Definition for singly-linked list.
 * function ListNode(val, next) {
 *     this.val = (val===undefined ? 0 : val)
 *     this.next = (next===undefined ? null : next)
 * }
 */
/**
 * @param {ListNode} head
 * @param {number} k
 * @return {ListNode}
 */
var rotateRight = function(head, k) {
    if(!head || k===0){
        return head;
    }
    let tail=head
    let length=1;
    while(tail.next!==null){
        tail=tail.next
        length++;
    }
    k=k%length;
    if(k===0){
        return head;
    }

    tail.next=head//cycle formed
    let lengthToNewHead=length-k;

    let newTail=tail;
    while(lengthToNewHead--){
        newTail=newTail.next //Final rotating point     
    }
    let newHead=newTail.next;
    newTail.next=null;
    return newHead;
};