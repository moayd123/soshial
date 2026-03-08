import React, { useContext, useRef } from 'react'
import { User, Button, Modal, ModalContent, ModalHeader, ModalBody, ModalFooter, useDisclosure } from '@heroui/react'
import axios from 'axios'
import { authContext } from './../context/AuthContextProvider'
import { useMutation, useQueryClient } from '@tanstack/react-query'

export default function PostComment({ comment, postId }) {

  const { token } = useContext(authContext)
  const queryClient = useQueryClient()

  const tokenAfterDecoded = token
    ? JSON.parse(atob(token.split(".")[1]))
    : null

  const { isOpen, onOpen, onOpenChange } = useDisclosure()
  const editRef = useRef(null)

  /* = DELETE COMMENT = */

  const deleteMutation = useMutation({

    mutationFn: async () => {
      return axios.delete(
        `https://route-posts.routemisr.com/posts/${postId}/comments/${comment._id}`,
        { headers: { token } }
      )
    },

    onMutate: async () => {
      const previousComments = queryClient.getQueryData(["comments", postId])
      queryClient.setQueryData(["comments", postId], old => {
        if (!old) return old
        return {
          ...old,
          data: {
            ...old.data,
            comments: old.data.comments.filter(c => c._id !== comment._id)
          }
        }
      })
      return { previousComments }
    },

    onError: (err, variables, context) => {
      queryClient.setQueryData(["comments", postId], context.previousComments)
    },

    onSettled: () => {
      queryClient.refetchQueries(["comments", postId])
    }

  })

  const handleDelete = async () => {
    if (window.confirm("Are you sure you want to delete this comment?")) {
      try {
        await deleteMutation.mutateAsync()
      } catch (err) {
        console.error(err)
      }
    }
  }

  /*= EDIT COMMENT =*/

  const editMutation = useMutation({

    mutationFn: async () => {
      return axios.put(
        `https://route-posts.routemisr.com/posts/${postId}/comments/${comment._id}`,
        { content: editRef.current.value },
        { headers: { token } }
      )
    },

    onMutate: async () => {
      const previousComments = queryClient.getQueryData(["comments", postId])
      queryClient.setQueryData(["comments", postId], old => {
        if (!old) return old
        return {
          ...old,
          data: {
            ...old.data,
            comments: old.data.comments.map(c =>
              c._id === comment._id
                ? { ...c, content: editRef.current.value }
                : c
            )
          }
        }
      })
      return { previousComments }
    },

    onError: (err, variables, context) => {
      queryClient.setQueryData(["comments", postId], context.previousComments)
    },

    onSettled: () => {
      queryClient.refetchQueries(["comments", postId])
    }

  })

  const handleEditSave = async () => {
    try {
      await editMutation.mutateAsync()
      onOpenChange(false)
    } catch (err) {
      console.error(err)
    }
  }

  return (
    <div className="w-full p-3 mt-3 rounded-xl bg-gray-100 flex justify-between">
      <div className="flex-1">
        <User
          avatarProps={{ src: comment.commentCreator?.photo }}
          name={comment.commentCreator?.name}
        />
        <span className="text-xs text-gray-400">
          {new Date(comment.createdAt).toLocaleString("eg-EG")}
        </span>
        <p className="text-sm mt-1">
          {comment.content}
        </p>
      </div>

      {comment.commentCreator?._id === String(tokenAfterDecoded?.user) && (
        <div className="flex flex-col gap-1 ml-3">
          <Button variant="light" size="sm" onClick={onOpen}>Edit</Button>
          <Button variant="light" color="danger" size="sm" onClick={handleDelete}>Delete</Button>
        </div>
      )}

      {/* = EDIT MODAL = */}
      <Modal isOpen={isOpen} onOpenChange={onOpenChange}>
        <ModalContent>
          {(onClose) => (
            <>
              <ModalHeader>Edit Comment</ModalHeader>
              <ModalBody>
                <textarea
                  defaultValue={comment.content}
                  ref={editRef}
                  className="border p-3 rounded-lg w-full"
                />
              </ModalBody>
              <ModalFooter>
                <Button variant="light" onPress={onClose}>Cancel</Button>
                <Button color="primary" onClick={handleEditSave}>Save</Button>
              </ModalFooter>
            </>
          )}
        </ModalContent>
      </Modal>
    </div>
  )
}