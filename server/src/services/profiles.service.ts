// src/services/profiles.service.ts

/**
 * Data Model Interfaces
 */

import type { Profile } from "../interfaces/profiles.interface.js";
import {db} from "../firebase.js";
import {cache, CACHE_KEYS, clearAllCache} from "../common/cache.service.js";
import {writeLog} from "../common/logger.service.js";

/**
 * Firebase Store
 */

const ProfileCollection = db.collection("Users");

/**
 * Service Methods
 */

/*
export const findAll = async (): Promise<Profile[]> => {
    return ProfileCollection.get().then((snapshot) => {
        const profiles: Profile[] = snapshot.docs.map((doc) => {
            return doc.data() as Profile;
        });
        return profiles;
    })
};*/

export const findById = async (id: string): Promise<Profile | null> => {
    const docRef = ProfileCollection.doc(id);
    return docRef.get().then((doc) => {
        if (doc.exists) {
            writeLog(`Profile Document data: ${JSON.stringify(doc.data())}`);
            return doc.data() as Profile;
        } else {
            writeLog("No such document!!!!!");
            return null;
        }
    })
};

export const findByName = async (name: string): Promise<Profile | null> => {
    return ProfileCollection.where('name', '==', name).get().then((snapshot)=>{
        return snapshot.docs.map((doc) => {
            return doc.data() as Profile;
        }).find((Profile: Profile) => Profile.name === name) ?? null;
    })
};

export const create = async (profileToCreate: Partial<Profile>): Promise<Profile> => {
    writeLog(`Creating Profile ${JSON.stringify(profileToCreate)}`);
    const now = new Date().toUTCString();
    const newProfile = {...profileToCreate, inscriptionDate: now}
    const docRef = await ProfileCollection.add(newProfile);
    writeLog(`Profile Document written with ID: ${docRef.id}`);
    clearAllCache();
    ProfileCollection.doc(docRef.id).update({
        id: docRef.id
    }).then(() => {
        writeLog("Profile Document id successfully updated!");
    });
    const Profile = {...newProfile} as Profile;
    Profile.id = docRef.id;
    return Profile;
};

export const update = async (
    profileUpdate: Partial<Profile>
): Promise<Profile | null> => {
    writeLog(`Update started with : ${JSON.stringify(profileUpdate)}`);
    const dataUpdate = { ...profileUpdate }
    const docRef = ProfileCollection.doc(dataUpdate.id!);
    return docRef.set(dataUpdate, {merge: true})
        .then(async () => {
            writeLog("Profile Document successfully updated!");
            clearAllCache();
            const doc = await docRef.get();
            if (doc.exists) {
                writeLog(`Profile Document data: ${JSON.stringify(doc.data())}`);
                return doc.data() as Profile;
            } else {
                writeLog("No such document!!!!!!");
                return null;
            }
        });
};

export const remove = async (id: string): Promise<void> => {
    writeLog(`Deletion started for id : ${id}`)
    const docRef = ProfileCollection.doc(id);
    return docRef.delete().then(() => {
        writeLog("Profile Document deleted");
        clearAllCache();
    })
};