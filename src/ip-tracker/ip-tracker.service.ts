import { Injectable } from '@nestjs/common';

@Injectable()
 export class IpTrackerService {
    async ipTracker(ip:any){
        console.log(`connect to ip tracker service with IP : ${ip}` );
        
    }
}
