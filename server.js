    require("dotenv").config();

    const express=require('express');
    const mongoose=require('mongoose');
    const jwt=require('jsonwebtoken')
    const cors=require('cors');
    const app=express();
    app.use(express.json());
    app.use(cors());

    // let todos=[]; 

    //  mongoose.connect('mongodb://localhost:27017/mern-app').then
    //  (()=>{
    //     console.log('connected with mongodb');
    //  })
    //  .catch((err)=>{
    //     console.log(err);
    //  })

    
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB Connected"))
  .catch(err => console.log(err));

const todoschema=new mongoose.Schema({
    title:{
        required:true,
        type:String
    },
    description:String
})

const todomodel= mongoose.model('todo',todoschema);

const userSchema = new mongoose.Schema({
    username: {
        type: String,
        required: true,
        unique: true
    },
    password: {
        type: String,
        required: true
    }
});

const User = mongoose.model("User", userSchema);
app.post("/register", async (req, res) => {
    try {
        const { username, password } = req.body;

        const existingUser = await User.findOne({ username });

        if (existingUser) {
            return res.status(400).json({
                message: "User already exists"
            });
        }

        const newUser = new User({
            username,
            password
        });

        await newUser.save();

        res.status(201).json({
            message: "Registration successful"
        });

    } catch (err) {
        console.log(err);
        res.status(500).json({
            message: "Internal Server Error"
        });
    }
});

app.post("/login", async (req, res) => {

    const { username, password } = req.body;

    const user = await User.findOne({ username });

    if (!user) {
        return res.status(401).json({
            message: "User not found"
        });
    }

    if (user.password !== password) {
        return res.status(401).json({
            message: "Invalid password"
        });
    }

    const token = jwt.sign(
        { id: user._id },
        process.env.JWT_SECRET,
        { expiresIn: "1h" }
    );

    res.json({
        message: "Login successful",
        token
    });

});

function isauth(req, res, next) {
  const header = req.headers['authorization'];

  if (!header) return res.status(401).send("No token");

  const token = header.split(" ")[1];

  if (!token) return res.status(401).send("Token missing");

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch {
    res.status(401).send("Invalid token");
  }
}

    app.post('/todos', isauth,async(req,res)=>{
        const {title,description}=req.body;

//         const newtodo={
//             id:todos.length+1,
//             title,
//             description

//         }; 
//  todos.push(newtodo);
try{
const newtodo = new todomodel({title,description});

await newtodo.save();
res.status(201).json(newtodo);
console.log(newtodo);
}
catch (error){
console.log(error);
 res.status(500).json({ error: 'Internal Server Error' }); 

}
// console.log(todos);

// res.status(201).json(newtodo);

    })

   app.get('/todos', isauth, async (req, res) => {
    try {
        const gettodo = await todomodel.find();
        res.json(gettodo);
    } catch (error) {
        console.log(error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});


app.put('/todos/:id', isauth,async(req,res)=>{

    try{
        const {title,description}=req.body;
        const id=req.params.id;
    const updatetodo=await todomodel.findByIdAndUpdate(
        id,
        { title,description},
        {new:true}
    )
    if(!updatetodo)
    {
        return res.status(404).json({message:'message not found'});
    }
     res.status(200).json(updatetodo);
}
catch(error)
{
console.log(error);
        res.status(500).json({ error: 'Internal Server Error' });
}
})


 app.delete('/todos/:id', isauth, async (req, res) => {
    try {
        const id = req.params.id;
        const deletetodo = await todomodel.findByIdAndDelete(id);

        if (!deletetodo) {
            return res.status(404).json({ message: 'Todo not found' });
        }

        res.status(200).json({ message: 'Todo deleted successfully' });
    } catch (error) {
        console.log(error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});


    const port = process.env.PORT || 5000;

app.listen(port, () => {
    console.log(`Server running on port ${port}`);
});