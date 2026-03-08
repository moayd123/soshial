import React, { useContext, useRef, useState } from 'react'
import { AiFillLike } from 'react-icons/ai'
import { FaComment, FaShare } from 'react-icons/fa'

import {
Card,
CardHeader,
CardBody,
CardFooter,
Avatar,
Button,
Image,
Dropdown,
DropdownTrigger,
DropdownMenu,
DropdownItem,
Modal,
ModalContent,
ModalHeader,
ModalBody,
ModalFooter,
useDisclosure
} from "@heroui/react"

import { Link } from 'react-router-dom'
import PostComment from './PostComment'
import axios from 'axios'
import { authContext } from './../context/AuthContextProvider'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { jwtDecode } from "jwt-decode"

export default function PostCard({ post , comments }) {

const queryClient = useQueryClient()

const inputRef = useRef(null)
const editBodyRef = useRef(null)
const editImageRef = useRef(null)

const {token} = useContext(authContext)

const tokenAfterDecoded = jwtDecode(token)

const {isOpen,onOpen,onOpenChange} = useDisclosure()
const {isOpen:isDeleteOpen,onOpen:onDeleteOpen,onOpenChange:onDeleteChange} = useDisclosure()

const [preview,setPreview] = useState(null)



/* = COMMENT = */

async function createComment(){

let userComment = inputRef.current.value

const formData = new FormData()
formData.append("content",userComment)

return axios.post(`https://route-posts.routemisr.com/posts/${post._id}/comments`,formData,{
headers:{token}
})

}

const {isPending,mutate} = useMutation({

mutationFn:createComment,

onSuccess:()=>{
inputRef.current.value=""
queryClient.invalidateQueries(["comments",post._id])
}

})



/* = DELETE = */

async function deletePost(){

return axios.delete(`https://route-posts.routemisr.com/posts/${post._id}`,{
headers:{token}
})

}

const deleteMutation = useMutation({

mutationFn:deletePost,

onSuccess:()=>{
queryClient.invalidateQueries(["posts"])
}

})



/* = EDIT = */

async function editPost(){

const formData = new FormData()

formData.append("body",editBodyRef.current.value)

if(editImageRef.current.files[0]){
formData.append("image",editImageRef.current.files[0])
}

return axios.put(`https://route-posts.routemisr.com/posts/${post._id}`,formData,{
headers:{token}
})

}

const editMutation = useMutation({

mutationFn:editPost,

onSuccess:()=>{
queryClient.invalidateQueries(["posts"])
}

})



/* = LIKE =*/

async function likePost(){
return axios.put(`https://route-posts.routemisr.com/posts/${post._id}/like`,{},{
headers:{token}
})
}

const likeMutation = useMutation({

mutationFn:likePost,

onSuccess:()=>{
queryClient.invalidateQueries(["posts"])
}

})



/* = PREVIEW IMAGE = */

function handleImagePreview(e){

const file = e.target.files[0]

if(file){
setPreview(URL.createObjectURL(file))
}

}

const hasComments = (comments && comments.length > 0) || post.topComment



return (

<>

<Card className="w-full max-w-xl mx-auto my-5 shadow-md">


<CardHeader className="justify-between">

<div className="flex gap-3">

<Avatar
isBordered
radius="full"
size="md"
src={post.user.photo}
/>

<div>

<h4 className="text-sm font-semibold">
{post.user.name}
</h4>

<Link to={`/postData/${post._id}`}>
<p className="text-xs text-gray-400">
{new Date(post.createdAt).toLocaleString("eg-eg")}
</p>
</Link>

</div>

</div>


{post.user._id === tokenAfterDecoded.user ?

<Dropdown>

<DropdownTrigger>
<Button variant="light">...</Button>
</DropdownTrigger>

<DropdownMenu>

<DropdownItem onClick={onOpen}>
Edit post
</DropdownItem>

<DropdownItem
color="danger"
className="text-danger"
onClick={onDeleteOpen}
>
Delete post
</DropdownItem>

</DropdownMenu>

</Dropdown>

:""}

</CardHeader>



<CardBody className="p-0">

{post.body && (

<p className="px-4 pb-2 text-sm">
{post.body}
</p>

)}

{post.image && (

<div className="w-full aspect-[4/3] overflow-hidden">

<Image
src={post.image}
className="w-full h-full object-cover"
/>

</div>

)}

</CardBody>



<CardFooter className="flex flex-col">


<div className="flex justify-around w-full border-t pt-2">


<div
onClick={()=>likeMutation.mutate()}
className="flex gap-1 items-center cursor-pointer hover:text-blue-600"
>

<AiFillLike/>

<p>Like</p>

</div>


<div className="flex gap-1 items-center cursor-pointer hover:text-blue-600">

<FaComment/>

<p>Comment</p>

</div>


<div className="flex gap-1 items-center cursor-pointer hover:text-blue-600">

<FaShare/>

<p>Share</p>

</div>


</div>


<br/>


<div className="flex gap-2 w-full">

<input
ref={inputRef}
placeholder="enter your comment"
className="border p-3 rounded-xl w-full"
/>

<Button
disabled={isPending}
onClick={mutate}
className="bg-sky-600 text-white"
>

{isPending ? "loading" : "comment"}

</Button>

</div>



{/* COMMENTS */}

{post.topComment && (
  <PostComment
    comment={post.topComment}
    postId={post._id}
  />
)}

{comments?.map((comment) => (
  <PostComment
    key={comment._id}
    comment={comment}
    postId={post._id}
  />
))}

{!hasComments && (
  <p className="text-gray-400 text-sm mt-2">
    No comments yet
  </p>
)}


</CardFooter>

</Card>



{/* EDIT MODAL */}

<Modal isOpen={isOpen} onOpenChange={onOpenChange}>

<ModalContent>

{(onClose)=>(

<>

<ModalHeader>Edit Post</ModalHeader>

<ModalBody>

<textarea
defaultValue={post.body}
ref={editBodyRef}
className="border p-3 rounded-lg w-full"
/>

<input
type="file"
ref={editImageRef}
onChange={handleImagePreview}
/>

{preview && (
<img
src={preview}
className="rounded-lg"
/>
)}

</ModalBody>


<ModalFooter>

<Button
variant="light"
onPress={onClose}
>
Cancel
</Button>

<Button
color="primary"
onClick={()=>{
editMutation.mutate()
onClose()
}}
>
Save
</Button>

</ModalFooter>

</>

)}

</ModalContent>

</Modal>



{/* DELETE CONFIRM */}

<Modal isOpen={isDeleteOpen} onOpenChange={onDeleteChange}>

<ModalContent>

{(onClose)=>(

<>

<ModalHeader>Delete Post</ModalHeader>

<ModalBody>

<p>Are you sure you want to delete this post?</p>

</ModalBody>

<ModalFooter>

<Button
variant="light"
onPress={onClose}
>
Cancel
</Button>

<Button
color="danger"
onClick={()=>{
deleteMutation.mutate()
onClose()
}}
>
Delete
</Button>

</ModalFooter>

</>

)}

</ModalContent>

</Modal>


</>

)

}