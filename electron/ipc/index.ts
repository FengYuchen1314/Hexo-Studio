/**
 * Hexo Studio - A cross-platform desktop application for managing Hexo blogs.
 * Inspired by and derived from Qexo (https://github.com/Qexo/Qexo).
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation, either version 3 of the License, or
 * (at your option) any later version.
 *
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
 * GNU General Public License for more details.
 *
 * You should have received a copy of the GNU General Public License
 * along with this program. If not, see <https://www.gnu.org/licenses/>.
 */

import { ipcMain } from 'electron'
import { registerAuthHandlers } from './auth.ipc'
import { registerSettingHandlers } from './setting.ipc'
import { registerPostHandlers } from './post.ipc'
import { registerPageHandlers } from './page.ipc'
import { registerProviderHandlers } from './provider.ipc'
import { registerImageHandlers } from './image.ipc'
import { registerFriendHandlers } from './friend.ipc'
import { registerTalkHandlers } from './talk.ipc'
import { registerNotificationHandlers } from './notification.ipc'
import { registerCustomHandlers } from './custom.ipc'
import { registerMigrateHandlers } from './migrate.ipc'
import { registerUpdateHandlers } from './update.ipc'
import { registerScriptHandlers } from './script.ipc'
import { registerPasskeyHandlers } from './passkey.ipc'
import { registerWebhookHandlers } from './webhook.ipc'
import { registerCacheHandlers } from './cache.ipc'
import { registerSyncHandlers } from './sync.ipc'

export function registerAllIpcHandlers(): void {
  registerAuthHandlers()
  registerSettingHandlers()
  registerProviderHandlers()
  registerPostHandlers()
  registerPageHandlers()
  registerImageHandlers()
  registerFriendHandlers()
  registerTalkHandlers()
  registerNotificationHandlers()
  registerCustomHandlers()
  registerMigrateHandlers()
  registerUpdateHandlers()
  registerScriptHandlers()
  registerPasskeyHandlers()
  registerWebhookHandlers()
  registerCacheHandlers()
  registerSyncHandlers()
}
