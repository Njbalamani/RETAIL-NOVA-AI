export type User = { id:number; email:string; fullName:string; role:string };
export type Store = { id:number; name:string; code:string; city?:string; region?:string; address?:string; managerName?:string; status:string };
export type Product = { id:number; name:string; sku:string; category?:string; brand?:string; description?:string; price:number; cost:number; status:string };
export type Customer = { id:number; name:string; email?:string; phone?:string; segment:string };
export type OrderItem = { productId:number; productName:string; sku:string; quantity:number; unitPrice:number; lineTotal:number };
export type SalesOrder = { id:number; storeId:number; storeName:string; customerId?:number; customerName:string; channel:string; status:string; orderDate:string; totalAmount:number; items:OrderItem[] };
export type InventoryRow = { id:number; storeId:number; storeName:string; productId:number; productName:string; sku:string; quantity:number; reorderLevel:number; reorderQty:number; lowStock:boolean };
