import { useCallback, useEffect, useState } from 'react'
import {
  addLocalExtraPhotos,
  createLocalMuse,
  deleteLocalMuse,
  listLocalMuses,
  removeLocalExtraPhoto,
  updateLocalMuse,
  type MuseRecordInput,
} from '../lib/localDb'
import type { MusePhoto, MuseWithPhotos, Side } from '../lib/types'
import { useAuth } from '../contexts/AuthContext'

export type MuseInput = MuseRecordInput

export function useMuses(side: Side) {
  const { user } = useAuth()
  const [muses, setMuses] = useState<MuseWithPhotos[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchMuses = useCallback(async () => {
    if (!user) {
      setMuses([])
      setLoading(false)
      return
    }
    setLoading(true)
    setError(null)
    try {
      const data = await listLocalMuses(side)
      setMuses(data)
    } catch (e: any) {
      setError(e?.message || 'Impossible de lire le stockage local.')
    } finally {
      setLoading(false)
    }
  }, [user, side])

  useEffect(() => {
    fetchMuses()
  }, [fetchMuses])

  const createMuse = async (input: MuseInput) => {
    if (!user) throw new Error('Non authentifié')
    const created = await createLocalMuse(user.id, input)
    await fetchMuses()
    return created
  }

  const updateMuse = async (id: string, input: MuseInput) => {
    await updateLocalMuse(id, input)
    await fetchMuses()
  }

  const deleteMuse = async (muse: MuseWithPhotos) => {
    await deleteLocalMuse(muse)
    await fetchMuses()
  }

  const addExtraPhotos = async (museId: string, paths: string[]) => {
    if (!user || paths.length === 0) return
    await addLocalExtraPhotos(user.id, museId, paths)
    await fetchMuses()
  }

  const removeExtraPhoto = async (photo: Pick<MusePhoto, 'id' | 'image_path'>) => {
    await removeLocalExtraPhoto(photo)
    await fetchMuses()
  }

  return {
    muses,
    loading,
    error,
    refetch: fetchMuses,
    createMuse,
    updateMuse,
    deleteMuse,
    addExtraPhotos,
    removeExtraPhoto,
  }
}

/** Fetch all muses for the gallery (both sides) */
export function useAllMuses() {
  const { user } = useAuth()
  const [muses, setMuses] = useState<MuseWithPhotos[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchAll = useCallback(async () => {
    if (!user) {
      setMuses([])
      setLoading(false)
      return
    }
    setLoading(true)
    setError(null)
    try {
      const data = await listLocalMuses()
      setMuses(data)
    } catch (e: any) {
      setError(e?.message || 'Impossible de lire le stockage local.')
    } finally {
      setLoading(false)
    }
  }, [user])

  useEffect(() => {
    fetchAll()
  }, [fetchAll])

  return { muses, loading, error, refetch: fetchAll }
}
