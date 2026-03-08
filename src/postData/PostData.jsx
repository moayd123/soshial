import React, { useContext, useEffect, useState } from 'react'
import Home from '../Pages/Home/Home'
import { Await, useParams } from 'react-router-dom'
import axios from 'axios';
import { authContext } from '../context/AuthContextProvider';
import PostCard from '../post/PostCard';
import PostLoading from '../post/PostLoading';
import { useQuery } from '@tanstack/react-query';

export default function PostData() {
   let {postId} = useParams()

  const {token} = useContext(authContext)
// const [post, setPost] = useState(null)

// const [loading, setLoading] = useState(true)
 console.log(postId);

  async function getPostData() {
    return axios.get(`https://route-posts.routemisr.com/posts/${postId}` , {
      headers : {
        token : token

      }
      
    })
// console.log(data);

// setPost(data.data.post)

// setLoading(false)


  }
  function getPostComments() {
    return axios.get(`https://route-posts.routemisr.com/posts/${postId}/comments?page=1&limit=10` , {
      headers : {
        token : token

      }
    })
  }

  const {isLoading , data , refetch} = useQuery( {
    queryFn :  getPostData,
    queryKey : ["postData" , postId],
    gcTime : 1000*60
  } )

   const {isLoading : commentsLoading , data : commentsData , refetch : refetchCommenets} = useQuery( {
     queryFn :  getPostComments,
    queryKey : ["comments" , postId],
  })
console.log("commentsData" , commentsData?.data.data.comments )

  if(isLoading) {
    return <PostLoading/>
  }
// useEffect( function() {
 
//   getPostData()
// } , [] )

  return <>
  <div className='flex justify-center' >

   <PostCard post={data.data.data.post} isHome={false} comments={ commentsData?.data.data.comments } /> 
  
  </div>
  </>
}
