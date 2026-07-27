export const userValidationSchema = {
    user_name:{
        notEmpty:{
            errorMessage :"User name must not be empty!"
        }
    },
    password:{
        notEmpty:{
            errorMessage :"password must not be empty!"
        }
    }
}