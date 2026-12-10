# A Space's icon, shaped like a product's (folders.icon, folders.image_url): a line
# icon's name or an emoji, or an uploaded image. Both NULL means no icon; nothing
# existing changes.
class AddIconToWorkspaces < ActiveRecord::Migration[8.1]
  def change
    add_column :workspaces, :icon, :string
    add_column :workspaces, :image_url, :string
  end
end
