import { createContext, useContext, useEffect, useMemo, useState } from 'react';
const CartContext=createContext(null);
export function CartProvider({children}){
 const [items,setItems]=useState(()=>JSON.parse(localStorage.getItem('cart')||'[]'));
 const [notification,setNotification]=useState(null);
 const save=(next)=>{
    setItems(next);
    localStorage.setItem('cart',JSON.stringify(next));
};
 const notify=(message,type='success')=>{
    setNotification({id:Date.now(),message,type});
 };
 useEffect(()=>{
    if(!notification)return undefined;
    const timer=setTimeout(()=>setNotification(null),3000);
    return()=>clearTimeout(timer);
 },[notification]);
 const add=(product,quantity=1)=>{
    if(product.stock<1){
       notify('This product is out of stock.','error');
       return;
    }
    const old=items.find(x=>x._id===product._id);
    const next=old?items.map(x=>x._id===product._id?{...x,quantity:Math.min(x.quantity+quantity,product.stock)}:x):[...items,{...product,quantity:Math.min(quantity,product.stock)}];
    save(next);
    notify(`${product.name} added to cart successfully.`);
 };
 const update=(id,quantity)=>{const p=items.find(x=>x._id===id);if(!p)return; save(items.map(x=>x._id===id?{...x,quantity:Math.max(1,Math.min(Number(quantity),x.stock))}:x));};
 const remove=id=>{
    const removed=items.find(x=>x._id===id);
    save(items.filter(x=>x._id!==id));
    if(removed) notify(`${removed.name} removed from cart successfully.`);
 };
 const removeMany=ids=>save(items.filter(x=>!ids.includes(x._id)));
 const clear=()=>{
    save([]);
    notify('Cart cleared successfully.');
 };
 const total=useMemo(()=>items.reduce((s,x)=>s+x.price*x.quantity,0),[items]);
 return (
   <CartContext.Provider value={{items,add,update,remove,removeMany,clear,total,count:items.reduce((s,x)=>s+x.quantity,0),notification}}>
     {children}
     {notification && (
       <div className={`cart-notification ${notification.type}`} role="status" aria-live="polite" key={notification.id}>
         <span className="cart-notification-icon" aria-hidden="true">{notification.type === 'error' ? '!' : '✓'}</span>
         <span>{notification.message}</span>
         <button type="button" onClick={()=>setNotification(null)} aria-label="Dismiss notification">×</button>
       </div>
     )}
   </CartContext.Provider>
 );
}
export const useCart=()=>useContext(CartContext);
