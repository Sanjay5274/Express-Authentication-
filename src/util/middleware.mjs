import {users} from './constent.mjs';

export const getUserIndexByid =(req,res,next)=>{
     const id =parseInt(req.params.id);
    if(isNaN(id)){
       return res.status(400).send({msg:"Bad Request , Invalid id"});
    }
    const userIndex =users.findIndex((user)=>user.id === id);
    if(userIndex === -1){
        return res.status(404).send({msg:"user not found"});
    }
    req.userIndex =userIndex;
    next();

}