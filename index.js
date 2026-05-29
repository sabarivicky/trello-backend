const express = require("express");

const jwt = require("jsonwebtoken");
const {authmiddleware} = require("./middleware");



let USER_ID = 1;
let ORGANIZATON_ID = 1;
let BOARD_ID = 1;
let ISSUES_ID = 1;


const USERS = [];
const ORGANIZATION = [];
const BOARDS = [];
const ISSUE = [];

const app = express();

app.use(express.json());

app.post('/signup',(req,res)=>{
    const username = req.body.username;
    const password = req.body.password;

    const userExists = USERS.find(u=> u.username === username);

    if(userExists){
        res.status(411).json({
            message:"User with this username already exists"
        })
        return;
    }

    USERS.push({
        username,
        password,
        id:USER_ID++
    })

    res.json({
        message:"You have signed up successfully"
    })
})


app.post('/signin',(req,res)=>{
    const username = req.body.username;
    const password = req.body.password;

    const userExists = USERS.find(u=> u.username === username && u.password === password);

    if(!userExists){
        res.status(411).json({
            message:"incorrect credentials"
        })
        return;
    }

    const token = jwt.sign({
        userId:userExists.id
    },"mysecretkey"
    );


    res.json({
        token
    })
})

app.post('/organization',authmiddleware,(req,res)=>{
    const userId = req.userId;

    ORGANIZATION.push(
        {
            id:ORGANIZATON_ID++,
            title: req.body.title,
            description:req.body.description,
            admin:userId,
            members:[]
        }
    )

    res.json({
        message:"Org created",
        id: ORGANIZATON_ID-1
    })
})

app.post('/add-member-to-organization',authmiddleware,(req,res)=>{
    const userId = req.userId;
    const OrganizationId = parseInt(req.body.organizationId);
    const memberUsername = req.body.memberUsername;

    const organization = ORGANIZATION.find(o=>o.id ===OrganizationId);

    if(!organization || organization.admin !== userId){
        res.status(411).json({
            message:"Organization does not exist or you are not an admin of this org"
        })
        return 
    }

    const memberUser = USERS.find(u=> u.username === memberUsername);

    if(!memberUser){
        res.status(411).json({
            message:"No user with this username exists in our db"
        })
        return
    }

    organization.members.push(memberUser.id);

    res.json({
        message:"New member added!"
    })
})

app.get("/organization",authmiddleware,(req,res)=>{
    const userId = req.userId;
    const organizationId = parseInt(req.query.organizationId); // "1"

    const organization = ORGANIZATION.find(org => org.id === organizationId);

    console.log(organization);
    console.log(userId);
    if (!organization || organization.admin !== userId) {
        res.status(411).json({
            message: "Either this org doesnt exist or you are not an admin of this org"
        })
        return
    }

    res.json({
        organization: {
            ...organization,
            members: organization.members.map(memberId => {
                const user = USERS.find(user => user.id === memberId);
                return {
                    id: user.id,
                    username: user.username
                }
            })
        }
    })

})
app.delete('/members',authmiddleware,(req,res)=>{
    const userId = req.userId;
    const organizationId = parseInt(req.body.organizationId);
    const memberUsername = req.body.memberUsername;

    const organization = ORGANIZATION.find(o=>o.id === organizationId);

    if(!organization || organization.admin!=userId){
        res.json({
            message:"either the organizatoin does not exist or you are not the admin of this org"
        })
        return;
    }

    const memberUser = USERS.find(u=>u.username === memberUsername);

    if(!memberUser){
        res.json({
            message:"the user does not exist in our db"
        })
        return; 
    }

    organization.members = organization.members.filter(id=>id !== memberUser.id);

    res.json({
        message:"member deleted!"
    })

})


app.listen(3000,()=>{
    console.log("app running");
});