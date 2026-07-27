import { Router } from "express";
import { products } from "../util/constent.mjs";

const router=Router();
router.get('/api/products',(req,res)=>{
    req.session.visited=true;
    console.log(req.session.id);
    const {query:{filter,value}}=req;
    if(filter && value){
        return res.send(
            products.filter(
                (product)=>product[filter].toLowerCase().includes(value)));
    }
    res.send(products);
})
router.get('/api/products/:id',(req,res)=>{
    const id =parseInt(req.params.id);
    if(isNaN(id)){
       return res.status(400).send({msg:"Bad Request , Invalid id"});
    }
    // console.log(id);
    const product =products.find((product)=>product.id === id);
    if(product){
        return res.send(product);
        console.log(product);
    }
   return res.status(404).send({msg:"Product not found!"});
})

export default router;