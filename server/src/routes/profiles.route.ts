import express, { type Request, type Response } from 'express';
import * as profileService from '../services/profiles.service.js';
import type { Profile } from '../interfaces/profiles.interface.js';
import { asyncTryCatch } from "../middleware/error.js";
import HttpException from "../common/http-exception.js";
import { writeError, writeLog } from "../common/logger.service.js";
import { getToken, SESSION_KEYS } from "../common/session.service.js";
import {cache} from "../middleware/cache.js";

/**
 * Router Definition
 */

export const profilesRoute = express.Router();

const NOT_FOUND_MESSAGE = "😅 Resource not found! 🏳️";
let errorMessage: string;

// GET /profile/:id
// cache user profile for 60s
profilesRoute.get(
    '/profile/:id',
    cache((req) => `profile:${req.params.id}`, 60),
    asyncTryCatch(async (req: Request, res: Response) => {

        const { id } = req.params;
        writeLog(`In Get by id with id : ${id}`);
        if (!id) {
            errorMessage = `id parameter not provided`;
            writeError(errorMessage);
            throw new HttpException(errorMessage, null, 400);
        }

        return profileService.findById(id.toString()).then((profile: Profile | null) => {
            handleSingleProfileResult(profile, res);
        });
    })
);

const cleanProfileDto = (profile: Profile) : Profile => {
    const result: Profile = {} as Profile;

    result.id = profile.id;
    result.name = profile.name;
    result.userId = profile.userId;
    result.inscriptionDate = profile.inscriptionDate;
    if(profile.description) {
        result.description = profile.description;
    }
    if(profile.picture) {
        result.picture = profile.picture;
    }

    return result;
}


const deleteProfile = (profile: Profile) => {
    profileService.remove(profile.id).then(() => {
        writeLog(`Task Document ${profile.id} deleted`);
    });
}

const handleSingleProfileResult = (profile: Profile | null, res: Response) => {
    if (!profile) {
        writeError(NOT_FOUND_MESSAGE);
        throw new HttpException(NOT_FOUND_MESSAGE, null, 404);
    }
    writeLog(`Task Document data: ${JSON.stringify(profile)}`);
    res.set('Cache-Control', 'public, max-age=60, s-maxage=120');
    res.status(200).send(cleanProfileDto(profile));
}