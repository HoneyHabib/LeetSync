/**
 * Definition for singly-linked list.
 * function ListNode(val, next) {
 *     this.val = (val===undefined ? 0 : val)
 *     this.next = (next===undefined ? null : next)
 * }
 */
/**
 * @param {ListNode} head
 * @return {boolean}
 */
var isPalindrome = function(head) {
    let slow=head;
    let fast=head;
    
    //two pointer to find the middle ele
    while(fast && fast.next){
        fast=fast.next.next;
        slow=slow.next;
    }
    //reversing the half of the list
    let prev=null;
    while(slow){
        let temp=slow.next;
        slow.next=prev;
        prev=slow;
        slow=temp;
    }
    // traversing and matching the ele of two list 
    let first=head;
    let second=prev;
    while(second){

    if(first.val!==second.val){
        return false;
    }
    first=first.next;
    second=second.next
    }
    return true;
    
};
