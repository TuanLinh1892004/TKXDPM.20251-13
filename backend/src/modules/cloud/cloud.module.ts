import { Module } from "@nestjs/common";
import { CloudProvider } from "./providers/cloud.provider";
import { CloudService } from "./cloud.service";

@Module({
    providers: [CloudProvider, CloudService],
    exports: [CloudService]
})
export class CloudModule {}